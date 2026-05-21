using MediCore.Api.DTOs;
using MediCore.Api.Services;
using MediCore.Domain.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MediCore.Api.Controllers;

[ApiController]
[Route("api/lab")]
[Authorize]
public class LabController : ControllerBase
{
    private readonly ILabService _labService;

    public LabController(ILabService labService)
    {
        _labService = labService;
    }

    [HttpPost("tests")]
    [Authorize(Roles = nameof(RoleOption.Doctor))]
    public async Task<IActionResult> CreateTest([FromBody] CreateLabTestRequestDto dto)
    {
        var result = await _labService.CreateTestAsync(dto);
        return CreatedAtAction(nameof(GetTestById), new { id = result.TestID }, result);
    }

    [HttpGet("tests")]
    [Authorize(Roles = $"{nameof(RoleOption.Admin)},{nameof(RoleOption.Doctor)},{nameof(RoleOption.Lab_Technician)},{nameof(RoleOption.Finance_Officer)},{nameof(RoleOption.Pharmacist)}")]
    public async Task<IActionResult> GetAllTests()
    {
        return Ok(await _labService.GetAllTestsAsync());
    }

    [HttpGet("tests/{id}")]
    [Authorize(Roles = $"{nameof(RoleOption.Admin)},{nameof(RoleOption.Doctor)},{nameof(RoleOption.Lab_Technician)},{nameof(RoleOption.Patient)},{nameof(RoleOption.Pharmacist)}")]
    public async Task<IActionResult> GetTestById(string id)
    {
        return Ok(await _labService.GetTestByIdAsync(id));
    }

    [HttpGet("tests/patient/{patientId}")]
    [Authorize(Roles = $"{nameof(RoleOption.Admin)},{nameof(RoleOption.Doctor)},{nameof(RoleOption.Lab_Technician)},{nameof(RoleOption.Patient)},{nameof(RoleOption.Finance_Officer)},{nameof(RoleOption.Pharmacist)}")]
    public async Task<IActionResult> GetTestsByPatient(string patientId)
    {
        return Ok(await _labService.GetTestsByPatientAsync(patientId));
    }

    [HttpGet("tests/technician/{technicianId}")]
    [Authorize(Roles = $"{nameof(RoleOption.Admin)},{nameof(RoleOption.Lab_Technician)}")]
    public async Task<IActionResult> GetTestsByLabTechnician(string technicianId)
    {
        return Ok(await _labService.GetTestsByLabTechnicianAsync(technicianId));
    }

    [HttpPut("tests/{id}/assign")]
    [Authorize(Roles = nameof(RoleOption.Admin))]
    public async Task<IActionResult> AssignTechnician(string id, [FromBody] AssignTechnicianRequestDto dto)
    {
        return Ok(await _labService.AssignTechnicianAsync(id, dto));
    }

    [HttpPut("tests/{id}/status")]
    [Authorize(Roles = nameof(RoleOption.Lab_Technician))]
    public async Task<IActionResult> UpdateTestStatus(string id, [FromBody] UpdateLabTestStatusRequestDto dto)
    {
        return Ok(await _labService.UpdateTestStatusAsync(id, dto));
    }

    [HttpPost("tests/{id}/report")]
    [Authorize(Roles = nameof(RoleOption.Lab_Technician))]
    public async Task<IActionResult> UploadReport(string id, [FromForm] UploadLabReportRequestDto dto)
    {
        return Created(string.Empty, await _labService.UploadReportAsync(id, dto));
    }

    [HttpGet("tests/{id}/report")]
    [Authorize(Roles = $"{nameof(RoleOption.Doctor)},{nameof(RoleOption.Admin)},{nameof(RoleOption.Lab_Technician)},{nameof(RoleOption.Patient)}")]
    public async Task<IActionResult> GetReport(string id)
    {
        return Ok(await _labService.GetReportAsync(id));
    }

    [HttpGet("tests/{id}/report/download")]
    [Authorize(Roles = $"{nameof(RoleOption.Doctor)},{nameof(RoleOption.Admin)},{nameof(RoleOption.Lab_Technician)},{nameof(RoleOption.Patient)}")]
    public async Task<IActionResult> DownloadReport(string id)
    {
        var file = await _labService.DownloadReportAsync(id);
        return File(file.Content, file.ContentType, file.DownloadName);
    }
}
